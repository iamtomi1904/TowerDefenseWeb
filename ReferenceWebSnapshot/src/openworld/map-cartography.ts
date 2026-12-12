import {HANDCRAFTED_SITES} from './handcrafted-sites.ts';
import {VILLAGE_DISTRICTS} from './village-districts.ts';
import {visibleVillageBuildings,type VillageMapBuilding} from './village-map-buildings.ts';
/** Districts are rendered only when their whole footprint has been explored. */
export function visibleVillageDistricts(seen:(x:number,z:number)=>boolean){return VILLAGE_DISTRICTS.filter(d=>[[0,0],[-d.radius,-d.radius],[-d.radius,d.radius],[d.radius,-d.radius],[d.radius,d.radius]].every(([x,z])=>seen(d.x-80+x,d.z+z)));}
export function drawVillageCartography(ctx:CanvasRenderingContext2D,minX:number,minZ:number,scale:number,seen:(x:number,z:number)=>boolean,houses:Iterable<{id:string;x:number;z:number}>,buildings:Iterable<VillageMapBuilding>=[]){
 if(scale<1.3)return;ctx.save();ctx.font='10px system-ui';ctx.textAlign='center';
 const actual=[...buildings],known=visibleVillageBuildings(seen,actual),actualKinds=new Set(actual.map(b=>b.kind)),districtBuildings:Record<string,string>={market:'village_market',medicine:'herbal_clinic',warehouse:'central_warehouse',forge:'forge',mill:'windmill',yard:'dining_hall',moon_church:'church',explorers:'adventurer_guild',garrison:'barracks'};
 const labels:{x:number;y:number;width:number}[]=[];
 const label=(name:string,x:number,y:number)=>{if(scale<2)return;const width=Math.min(150,Math.ceil(ctx.measureText(name).width)+8);if(x-width/2<0||x+width/2>512||y<0||y+13>512||labels.some(p=>Math.abs(p.x-x)<(p.width+width)/2+3&&Math.abs(p.y-y)<16))return;labels.push({x,y,width});ctx.fillStyle='#152822';ctx.fillRect(x-width/2,y,width,13);ctx.fillStyle='#e5dfc2';ctx.fillText(name,x,y+10);};
 for(const d of visibleVillageDistricts(seen)){
  if(actualKinds.has(districtBuildings[d.id]))continue;
  const x=(d.x-80-minX)*scale,z=(d.z-minZ)*scale,r=d.radius*scale;if(x+r<0||x-r>512||z+r<0||z-r>512)continue;
  ctx.fillStyle=d.kind==='farm'?'#9b8b4c80':d.kind==='pen'?'#c5a97780':d.kind==='trade'?'#c5825170':'#a8b99f55';ctx.fillRect(x-r,z-r,r*2,r*2);ctx.strokeStyle='#e0c58c';ctx.lineWidth=1;ctx.strokeRect(x-r,z-r,r*2,r*2);
  drawMapSymbol(ctx,x,z,d.kind==='farm'?'farm':d.kind==='pen'?'pen':'town','#f1dba0');
  label(d.name.split(' · ')[0],x,z+r+1);
 }
 for(const b of known){const x=(b.x-minX)*scale,z=(b.z-minZ)*scale;if(x<0||z<0||x>512||z>512)continue;ctx.fillStyle=b.kind==='town_hall'?'#ddc16d55':'#a9bc9660';ctx.fillRect(x-b.width*scale/2,z-b.depth*scale/2,b.width*scale,b.depth*scale);drawMapSymbol(ctx,x,z,b.symbol,b.kind==='town_hall'?'#ffe0a0':'#d9e4b7');label(b.name,x,z+11);}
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
 else if(kind==='hospital'){pixel(-2,-6,4,13);pixel(-6,-2,12,4);}
 else if(kind==='church'){for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)if(x*x+y*y<=36&&(x-3)*(x-3)+(y+2)*(y+2)>27)pixel(x,y,1,1);}
 else if(kind==='barracks'){pixel(-5,-6,10,8);for(let y=2;y<=6;y++)pixel(y-7,y,14-y*2,1);ctx.fillStyle='#172b27';pixel(-1,-4,2,8);pixel(-3,-1,6,2);}
 else if(kind==='mayor'){pixel(-6,-1,12,7);pixel(-4,-4,8,2);pixel(-1,-7,2,4);pixel(1,-7,4,2);ctx.fillStyle='#172b27';for(const x of [-4,0,4])pixel(x,1,1,3);}
 else if(kind==='market'){pixel(-6,-1,12,2);pixel(-5,1,10,5);pixel(-4,-4,2,3);pixel(2,-4,2,3);pixel(-2,-6,4,2);ctx.fillStyle='#172b27';for(const x of [-3,0,3])pixel(x,2,1,3);}
 else if(kind==='weapons'){for(let n=0;n<9;n++)pixel(-4+n,4-n,2,2);pixel(-5,1,6,2);pixel(-4,3,2,4);}
 else if(kind==='tools'){for(let n=0;n<10;n++)pixel(-5+n,5-n,2,2);pixel(-6,-5,11,2);pixel(4,-4,2,3);}
 else if(kind==='goods'){pixel(-5,-4,10,10);ctx.fillStyle='#172b27';pixel(-5,-1,10,1);pixel(-1,-2,3,4);}
 else if(kind==='seeds'){pixel(-1,-1,2,8);pixel(-5,-4,4,4);pixel(1,-6,5,4);pixel(-5,6,10,1);}
 else if(kind==='restaurant'){pixel(-3,-4,7,9);ctx.fillStyle='#172b27';pixel(-1,-2,3,5);ctx.fillStyle=color;pixel(-6,-5,1,12);pixel(5,-5,2,12);pixel(-7,-5,4,3);}
 else if(kind==='guild'){pixel(-1,-7,2,14);pixel(-7,-1,14,2);for(let n=0;n<4;n++){pixel(-4+n,3-n,2,2);pixel(n,-n-2,2,2);}}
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
