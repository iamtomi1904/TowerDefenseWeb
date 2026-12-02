import {HANDCRAFTED_SITES} from './handcrafted-sites.ts';
import {VILLAGE_DISTRICTS} from './village-districts.ts';
/** Districts are rendered only when their whole footprint has been explored. */
export function visibleVillageDistricts(seen:(x:number,z:number)=>boolean){return VILLAGE_DISTRICTS.filter(d=>[[0,0],[-d.radius,-d.radius],[-d.radius,d.radius],[d.radius,-d.radius],[d.radius,d.radius]].every(([x,z])=>seen(d.x-80+x,d.z+z)));}
export function drawVillageCartography(ctx:CanvasRenderingContext2D,minX:number,minZ:number,scale:number,seen:(x:number,z:number)=>boolean,houses:Iterable<{id:string;x:number;z:number}>){
 if(scale<1.3)return;ctx.save();ctx.font='10px system-ui';ctx.textAlign='center';
 for(const d of visibleVillageDistricts(seen)){
  const x=(d.x-80-minX)*scale,z=(d.z-minZ)*scale,r=d.radius*scale;if(x+r<0||x-r>512||z+r<0||z-r>512)continue;
  ctx.fillStyle=d.kind==='farm'?'#9b8b4c80':d.kind==='pen'?'#c5a97780':d.kind==='trade'?'#c5825170':'#a8b99f55';ctx.fillRect(x-r,z-r,r*2,r*2);ctx.strokeStyle='#e0c58c';ctx.lineWidth=1;ctx.strokeRect(x-r,z-r,r*2,r*2);
  drawMapSymbol(ctx,x,z,d.kind==='farm'?'farm':d.kind==='pen'?'pen':'town','#f1dba0');
  if(scale>=2){ctx.fillStyle='#152822';ctx.fillRect(x-53,z+r+1,106,13);ctx.fillStyle='#e5dfc2';ctx.fillText(d.name.split(' · ')[0],x,z+r+11);}
 }
 for(const h of houses){if(!h.id.startsWith('town:origin:')||!seen(h.x,h.z))continue;const x=Math.round((h.x-minX)*scale),z=Math.round((h.z-minZ)*scale);if(x<0||z<0||x>512||z>512)continue;ctx.fillStyle='#ad6d4e';ctx.fillRect(x-3,z-2,6,5);ctx.fillStyle='#efd7a8';ctx.fillRect(x-2,z+2,4,3);}
 ctx.restore();
}

export function knownMapLandmarks(discovered:ReadonlySet<string>,hints:ReadonlySet<string>,surveyed:readonly string[]=[]){
 return HANDCRAFTED_SITES.filter(s=>discovered.has(s.id)||hints.has(s.id)||surveyed.includes(s.code));
}
export function zoomMapAt(center:{x:number;z:number},span:number,next:number,u:number,v:number){
 const target=Math.max(64,Math.min(1536,next));return {span:target,center:{x:center.x+(u-.5)*(span-target),z:center.z+(v-.5)*(span-target)}};
}
/** Tiny solid pixel silhouettes stay legible without platform-dependent emoji fonts. */
export function drawMapSymbol(ctx:CanvasRenderingContext2D,x:number,y:number,kind:string,color:string){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.fillStyle='#172b27';ctx.fillRect(-8,-9,16,18);ctx.fillStyle=color;
 const pixel=(x:number,y:number,w=2,h=2)=>ctx.fillRect(x,y,w,h);
 if(kind==='farm'){for(let row=0;row<3;row++){pixel(-5,-4+row*4,10,1);for(let col=0;col<3;col++)pixel(-4+col*4,-5+row*4,1,3);}}
 else if(kind==='pen'){pixel(-5,-3,10,6);ctx.fillStyle='#172b27';pixel(-2,-2,3,2);pixel(-3,3,1,2);pixel(3,3,1,2);}
 else if(kind==='town'||kind==='home'){pixel(-5,-1,10,6);for(let row=0;row<4;row++)pixel(-row-1,-5+row,(row+1)*2,1);ctx.fillStyle='#172b27';pixel(-1,1,2,4);}
 else if(kind==='cave'){pixel(-5,-3,10,8);pixel(-3,-5,6,2);ctx.fillStyle='#172b27';pixel(-2,-1,4,6);}
 else if(kind==='waystone'||kind==='landmark'){for(let row=0;row<5;row++){const half=4-Math.abs(row-2);pixel(-half,-4+row*2,half*2,2);}}
 else if(kind==='well'){pixel(-5,-3,10,2);pixel(-5,3,10,2);pixel(-5,-1,2,4);pixel(3,-1,2,4);}
 else if(kind==='camp'){pixel(-4,-6,2,13);pixel(-2,-6,7,5);}
 else if(kind==='ruin'){pixel(-5,-5,3,10);pixel(2,-2,3,7);pixel(-5,4,10,2);pixel(-5,-6,5,2);}
 else if(kind==='player'){for(let row=0;row<5;row++)pixel(-5+row,-4+row*2,10-row*2,2);}
 else if(kind==='lead'||kind==='!'){pixel(-1,-6,3,7);pixel(-1,4,3,2);}
 else{pixel(-1,-6,2,12);pixel(-6,-1,12,2);pixel(-4,-4,2,2);pixel(2,2,2,2);pixel(2,-4,2,2);pixel(-4,2,2,2);}
 ctx.restore();
}
export function drawMapCompassAndScale(ctx:CanvasRenderingContext2D,span:number){
 ctx.save();ctx.fillStyle='#172b27';ctx.fillRect(10,9,33,50);ctx.fillStyle='#efddb0';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('B',26,22);
 for(let i=0;i<5;i++)ctx.fillRect(26-i,26+i,1+i*2,2);ctx.fillRect(25,32,2,18);ctx.fillStyle='#8baf9c';ctx.fillRect(21,45,10,2);
 const units=span>=768?100:span>=384?50:span>=192?25:10,width=Math.round(units/span*512);
 ctx.fillStyle='#172b27';ctx.fillRect(12,480,width+20,23);ctx.strokeStyle='#efddb0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(20,486);ctx.lineTo(20,492);ctx.lineTo(20+width,492);ctx.lineTo(20+width,486);ctx.stroke();ctx.fillStyle='#efddb0';ctx.textAlign='left';ctx.font='11px sans-serif';ctx.fillText(String(units),23,488);ctx.restore();
}
