import {defaultOutfit,type AvatarId,type ClothSlot} from '../ReferenceWebSnapshot/src/openworld/avatar.ts';
import {heroHead,HERO_HEAD_ANCHORS} from '../ReferenceWebSnapshot/src/openworld/hero-head-pixels.ts';
import {heroPose,HERO_CELL,type HeroPose,type HeroAction,type Joint} from '../ReferenceWebSnapshot/src/openworld/hero-poses.ts';

export const DOLL=HERO_CELL;
type Color=readonly [number,number,number,number];
type Palette=readonly [Color,Color,Color,Color];
export type HeroOutfit=Partial<Record<ClothSlot,string>>;
type Cut='plain'|'leaves'|'bark'|'quilt'|'fur'|'blouse'|'skirt'|'moon'|'moon-skirt'|'circlet';
export interface WearableVisual {slot:ClothSlot;colors:readonly [string,string,string,string];cut:Cut}
const ink:Color=[40,34,30,255];
const color=(hex:string):Color=>{const n=parseInt(hex.slice(1),16);return [n>>16&255,n>>8&255,n&255,255];};
const palette=(values:WearableVisual['colors']):Palette=>values.map(color) as unknown as Palette;

/** Add an item definition once. It fits both heroes, every view and every action. */
export const WEARABLE_VISUALS:Record<string,WearableVisual>={
 basic_shirt:{slot:'body',colors:['#716b59','#aaa68b','#d8d2b6','#f1e8cf'],cut:'plain'},
 basic_trousers:{slot:'legs',colors:['#353b36','#555e50','#7b836d','#a7aa8b'],cut:'plain'},
 basic_boots:{slot:'feet',colors:['#38271e','#62432b','#916340','#bb9164'],cut:'plain'},
 linen_blouse:{slot:'body',colors:['#655d78','#b0a3be','#e9deec','#fff4ed'],cut:'blouse'},
 linen_skirt:{slot:'legs',colors:['#344b54','#587884','#83a6ac','#b4d2ce'],cut:'skirt'},
 moonweave_coat:{slot:'body',colors:['#4b597c','#8b9fc0','#e0e8f1','#fff7dc'],cut:'moon'},
 moonweave_skirt:{slot:'legs',colors:['#4b597c','#8b9fc0','#e0e8f1','#fff7dc'],cut:'moon-skirt'},
 moonweave_pants:{slot:'legs',colors:['#414966','#6b7f9e','#acbfd3','#dbe7ee'],cut:'plain'},
 moonweave_boots:{slot:'feet',colors:['#3c405c','#677591','#a4bacb','#eee7cf'],cut:'moon'},
 moonweave_circlet:{slot:'head',colors:['#5c627f','#aaaec5','#dae6ed','#fff3cd'],cut:'circlet'},
 white_wolf_coat:{slot:'body',colors:['#5b626d','#969ca1','#d8dedc','#fff7e5'],cut:'fur'},
};
for(const [name,cut,colors]of [
 ['cloth','plain',['#635b48','#a79976','#d5c8a5','#f4e7c7']],
 ['leaf','leaves',['#263e2a','#456b39','#79a456','#b6d783']],
 ['bark','bark',['#493025','#775038','#ad794a','#d6ad73']],
 ['padded','quilt',['#483c32','#7b644b','#b7966a','#e4c696']],
] as const)for(const [suffix,slot]of [['hat','head'],['coat','body'],['pants','legs'],['boots','feet']] as const)WEARABLE_VISUALS[name+'_'+suffix]={slot,cut,colors};

function put(b:Uint8ClampedArray,x:number,y:number,c:Color){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=DOLL||y>=DOLL)return;const i=(y*DOLL+x)*4;b[i]=c[0];b[i+1]=c[1];b[i+2]=c[2];b[i+3]=c[3];}
function ellipse(b:Uint8ClampedArray,cx:number,cy:number,rx:number,ry:number,c:Color){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if((x-cx)**2/rx**2+(y-cy)**2/ry**2<=1)put(b,x,y,c);}
function line(b:Uint8ClampedArray,a:Joint,z:Joint,r:number,c:Color){const steps=Math.ceil(Math.hypot(z[0]-a[0],z[1]-a[1]))||1;for(let i=0;i<=steps;i++)ellipse(b,a[0]+(z[0]-a[0])*i/steps,a[1]+(z[1]-a[1])*i/steps,r,r,c);}
function polygon(b:Uint8ClampedArray,points:Joint[],p:Palette,cut:Cut='plain'){
 const ys=points.map(v=>v[1]),xs=points.map(v=>v[0]),x0=Math.floor(Math.min(...xs)),x1=Math.ceil(Math.max(...xs));
 for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=x0;x<=x1;x++){
  let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],z=points[j];if((a[1]>y)!==(z[1]>y)&&x<(z[0]-a[0])*(y-a[1])/(z[1]-a[1])+a[0])inside=!inside;}
  if(!inside)continue;
  const u=(x-x0)/Math.max(1,x1-x0);let c=u<.18?p[3]:u>.8?p[0]:u>.6?p[1]:p[2];
  if(cut==='bark'&&(x+Math.floor(y/6))%6===0)c=p[1];
  if(cut==='quilt'&&(x+y)%12===0)c=p[1];
  if(cut==='leaves'&&(x+Math.floor(y/5)*3)%9===0)c=p[1];
  put(b,x,y,c);
 }
 for(let i=0;i<points.length;i++)line(b,points[i],points[(i+1)%points.length],.55,ink);
}
/** Outlines belong to the garment silhouette, not to every overlapping limb piece. */
function mergeGarmentSeams(b:Uint8ClampedArray,t:Palette){
 const source=b.slice(),isInk=(i:number)=>source[i]===ink[0]&&source[i+1]===ink[1]&&source[i+2]===ink[2];
 for(let y=1;y<DOLL-1;y++)for(let x=1;x<DOLL-1;x++){
  const i=(y*DOLL+x)*4;if(!source[i+3]||!isInk(i))continue;
  const neighbors=[i-4,i+4,i-DOLL*4,i+DOLL*4];
  if(!neighbors.every(j=>source[j+3]))continue;
  const fill=neighbors.find(j=>!isInk(j));
  put(b,x,y,fill===undefined?t[1]:[source[fill],source[fill+1],source[fill+2],255]);
 }
}
const skin=(hero:AvatarId):Palette=>palette(hero==='lam'?['#b57960','#d99e7e','#f1c5a3','#ffddbd']:['#925b40','#bc8057','#e1aa7c','#f4caa3']);
const empty=()=>new Uint8ClampedArray(DOLL*DOLL*4);
function blit(dst:Uint8ClampedArray,src:Uint8ClampedArray,dx=0,dy=0){for(let y=0;y<DOLL;y++)for(let x=0;x<DOLL;x++){const i=(y*DOLL+x)*4;if(src[i+3])put(dst,x+dx,y+dy,[src[i],src[i+1],src[i+2],src[i+3]]);}}
function hand(b:Uint8ClampedArray,h:Joint,s:Palette){ellipse(b,h[0],h[1],2.6,3.2,ink);ellipse(b,h[0],h[1]-.3,2.0,2.6,s[2]);put(b,h[0]-1,h[1]-1,s[3]);put(b,h[0]+1,h[1]+1,s[1]);}
function hands(b:Uint8ClampedArray,p:HeroPose,s:Palette){for(const h of [p.handL,p.handR])hand(b,h,s);}
/** Continuous tapered limbs: one outer silhouette, no circular joint seams. */
function tapered(b:Uint8ClampedArray,points:Joint[],radii:number[],t:Palette){
 for(let pass=0;pass<3;pass++)for(let n=1;n<points.length;n++){
  const a=points[n-1],z=points[n],steps=Math.max(1,Math.ceil(Math.hypot(z[0]-a[0],z[1]-a[1])));
  for(let i=0;i<=steps;i++){const f=i/steps,r=radii[n-1]+(radii[n]-radii[n-1])*f,x=a[0]+(z[0]-a[0])*f,y=a[1]+(z[1]-a[1])*f;
   ellipse(b,x-(pass===2?.7:0),y,Math.max(.6,r+(pass===0?.65:pass===2?-1.1:0)),Math.max(.6,r+(pass===0?.65:pass===2?-1.1:0)),pass===0?ink:pass===1?t[1]:t[2]);
  }
 }
}
/** Raised forearms pass in front of hair; the head remains an immutable identity layer. */
function raisedArms(b:Uint8ClampedArray,p:HeroPose,hero:AvatarId,visual:WearableVisual|undefined){
 const s=skin(hero),garment=visual?drawGarment(visual,p,hero):null;
 for(const side of ['L','R']as const){
  const e=p[`elbow${side}`],h=p[`hand${side}`];if(h[1]>p.shoulderR[1]+5)continue;
  const layer=empty();tapered(layer,[e,h],[2.4,1.8],s);
  if(garment){const mask=empty();tapered(mask,[e,h],[4.5,3.5],s);for(let i=0;i<layer.length;i+=4)if(mask[i+3]&&garment[i+3]){layer[i]=garment[i];layer[i+1]=garment[i+1];layer[i+2]=garment[i+2];layer[i+3]=255;}}
  blit(b,layer);hand(b,h,s);
 }
}

function anatomy(hero:AvatarId,p:HeroPose){
 const b=empty(),s=skin(hero),cx=p.waist[0],y=p.waist[1],half=p.side?5.2:8.5;
 for(const side of ['L','R']as const){
  tapered(b,[p[`hip${side}`],p[`knee${side}`],p[`foot${side}`]],[3.4,2.8,2.2],s);
  tapered(b,[p[`shoulder${side}`],p[`elbow${side}`],p[`hand${side}`]],[2.8,2.4,1.8],s);
 }
 polygon(b,[[cx-3,p.neck[1]+2],[cx+3,p.neck[1]+2],[cx+half,p.shoulderR[1]],[cx+half-1,y-4],[cx+half,y+5],[cx-half,y+5],[cx-half+1,y-4],[cx-half,p.shoulderL[1]]],s);
 ellipse(b,p.neck[0],p.neck[1]+3,3.5,6,s[2]);
 mergeGarmentSeams(b,s);hands(b,p,s);return b;
}

function drawGarment(visual:WearableVisual,p:HeroPose,hero:AvatarId='lam'):Uint8ClampedArray{
 const b=empty(),t=palette(visual.colors),cx=p.waist[0],y=p.waist[1];
 if(visual.slot==='feet')for(const side of ['L','R']as const){
  const f=p[`foot${side}`],toe=p.side?p.facing*2:0;
  tapered(b,[[f[0],f[1]-9],[f[0],f[1]-2]],[3.0,2.8],t);
  ellipse(b,f[0]+toe,f[1],4.5,2.8,ink);ellipse(b,f[0]+toe-.5,f[1]-.5,3.8,2.0,t[2]);
  line(b,[f[0]-3+toe,f[1]+2],[f[0]+3+toe,f[1]+2],.55,t[0]);
  line(b,[f[0]-2.5,f[1]-8],[f[0]+2.5,f[1]-8],.55,t[3]);
  for(let j=0;j<2;j++)line(b,[f[0]-1,f[1]-6+j*2],[f[0]+1,f[1]-5+j*2],.45,t[3]);
 }
 else if(visual.slot==='legs'){
  if(visual.cut==='skirt'||visual.cut==='moon-skirt'){
   const sway=(p.footR[1]-p.footL[1])*.10,half=p.side?9.5:15,hem=y+16;
   polygon(b,[[cx-7,y-2],[cx+7,y-2],[cx+half+sway,hem-2],[cx+half-4+sway,hem],[cx-1+sway,hem+1],[cx-half+3+sway,hem],[cx-half+sway,hem-2]],t);
   for(const dx of [-.68,-.25,.25,.68]){line(b,[cx+dx*6,y+3],[cx+dx*(half-2)+sway,hem-3],.5,t[1]);line(b,[cx+dx*6-1,y+5],[cx+dx*(half-2)+sway-1,hem-4],.4,t[3]);}
   const trim=visual.cut==='moon-skirt'?color('#d7bd7c'):t[1];
   line(b,[cx-half+2+sway,hem-2],[cx+sway,hem],.55,trim);line(b,[cx+sway,hem],[cx+half-2+sway,hem-2],.55,trim);
   if(visual.cut==='moon-skirt')for(let x=cx-half+4;x<cx+half-2;x+=6){put(b,x+sway,hem-5,color('#fff3c8'));put(b,x+sway+1,hem-6,color('#b3e7ef'));}
   return b;
  }
  for(const side of ['L','R']as const){const a=p[`hip${side}`],k=p[`knee${side}`],f=p[`foot${side}`],ankle:Joint=[f[0],f[1]-8.5];
   tapered(b,[a,k,ankle],[3.7,3.3,2.6],t);line(b,[ankle[0]-2,ankle[1]],[ankle[0]+2,ankle[1]],.5,t[3]);
   line(b,[k[0]+1,k[1]-2],[k[0]+2,k[1]+1],.45,t[1]);
  }
  polygon(b,[[cx-7,y-2],[cx+7,y-2],[cx+7,y+6],[cx-7,y+6]],t,visual.cut);
  mergeGarmentSeams(b,t);line(b,[cx-6,y],[cx+6,y],.55,t[0]);
  if(!p.back&&!p.side){put(b,cx,y,t[3]);line(b,[cx+2,y+2],[cx+2,y+5],.45,t[1]);}
 }else if(visual.slot==='body'){
  const tailored=visual.cut==='blouse'||visual.cut==='moon',bulk=visual.cut==='fur'?1.8:visual.cut==='quilt'?1:0;
  const half=(p.side?5.7:10)+bulk,top=p.neck[1]+1,hem=y+3,chest=p.shoulderR[1]+6;
  const sleeves=(side:'L'|'R')=>{const a=p[`shoulder${side}`],e=p[`elbow${side}`],h=p[`hand${side}`],short=visual.cut==='bark'||visual.cut==='leaves';
   const cuff:Joint=short?[a[0]+(e[0]-a[0])*.4,a[1]+(e[1]-a[1])*.4]:[e[0]+(h[0]-e[0])*.45,e[1]+(h[1]-e[1])*.45];
   if(short)tapered(b,[a,cuff],[3.3+bulk,2.9+bulk],t);else tapered(b,[a,e,cuff],[3.2+bulk,2.9+bulk,2.4+bulk],t);
   if(visual.cut==='blouse')ellipse(b,a[0]+(e[0]-a[0])*.22,a[1]+(e[1]-a[1])*.22,3.2,3.5,t[2]);
   line(b,[cuff[0]-2,cuff[1]],[cuff[0]+2,cuff[1]],.5,t[3]);
  };
  // Far sleeve is behind the torso; the near sleeve no longer bulges out like a belly.
  sleeves('L');if(!p.side)sleeves('R');
  polygon(b,[[cx-3,top],[cx+3,top],[cx+half-1,p.shoulderR[1]-1],[cx+half,chest],[cx+half-2,y-3],[cx+half-1,hem-1],[cx+half-4,hem],[cx-half+3,hem],[cx-half+1,hem-1],[cx-half+2,y-3],[cx-half,chest],[cx-half+1,p.shoulderL[1]-1]],t,visual.cut);
  if(p.side)sleeves('R');
  mergeGarmentSeams(b,t);
  const trim=visual.cut==='moon'?color('#d7bd7c'):t[1],front=cx+(p.side?p.facing*3:0);
  // Curved collar, short fold strokes, and a soft hem instead of rigid vertical stripes.
  if(!p.back){line(b,[front-3,top+1],[front,top+4],.55,t[3]);line(b,[front,top+4],[front+3,top+1],.55,t[1]);
   line(b,[front,top+5],[front,hem-4],.4,t[1]);for(let j=0;j<3;j++)put(b,front+1,top+7+j*5,tailored?color('#d7bd7c'):t[0]);
  }else line(b,[cx,top+4],[cx,y-1],.4,t[1]);
  for(const dx of [-1,1])line(b,[cx+dx*(half-3),y-3],[cx+dx*(half-2),hem-2],.4,t[1]);
  line(b,[cx-half+3,hem-1],[cx+half-3,hem-1],.45,trim);
  if(visual.cut==='moon'){
   polygon(b,[[cx-3,top],[cx+3,top],[cx+half,top+6],[cx+half-3,top+8],[cx,top+5],[cx-half+3,top+8],[cx-half,top+6]],palette(['#70839e','#c3d2df','#e6edf0','#fff4d6']));
   line(b,[cx-half+2,top+6],[cx,top+5],.45,trim);line(b,[cx,top+5],[cx+half-2,top+6],.45,trim);
   if(!p.back){ellipse(b,front,top+6,1.6,1.7,trim);put(b,front,top+6,color('#b3f2f6'));}
   for(const dx of [-1,1]){put(b,cx+dx*(half-4),hem-5,trim);put(b,cx+dx*(half-4),hem-7,color('#b3e7ef'));}
  }
  if(visual.cut==='leaves')for(let x=cx-half+2;x<cx+half-2;x+=4)polygon(b,[[x,hem-2],[x+4,hem-2],[x+2,hem+1]],t);
  if(visual.cut==='fur')for(let x=cx-half+3;x<cx+half-2;x+=3)ellipse(b,x,top+2,2.2,2,t[3]);
 }else{
  const crown=HERO_HEAD_ANCHORS[hero][p.direction].crown,cy=crown[1]+p.head[1],hx=crown[0]+p.head[0],rx=p.side?19:24;
  if(visual.cut==='circlet'){
   const bandY=cy+10;line(b,[hx-rx*.65,bandY+2],[hx,bandY-1],1,t[1]);line(b,[hx,bandY-1],[hx+rx*.65,bandY+2],1,t[3]);
   polygon(b,[[hx,bandY-5],[hx+3,bandY-1],[hx,bandY+3],[hx-3,bandY-1]],palette(['#647f91','#95c5da','#c2f1f7','#fff3cf']));return b;
  }
  const capRx=p.side?16:20,capY=cy-5;
  ellipse(b,hx,capY,capRx,9,ink);ellipse(b,hx,capY,capRx-1,8,t[1]);ellipse(b,hx-2,capY-2,capRx-4,5.5,t[2]);
  ellipse(b,hx,cy+2,capRx+2,2.7,t[0]);ellipse(b,hx-1,cy+1,capRx+1,1.6,t[2]);
  line(b,[hx-capRx+2,cy],[hx+capRx-2,cy],.5,t[3]);
  if(visual.cut==='leaves')for(let x=hx-capRx+3;x<hx+capRx-2;x+=5)polygon(b,[[x,capY],[x+4,capY-1],[x+2,cy+1]],t);
  else for(let x=hx-capRx+4;x<hx+capRx-3;x+=6)put(b,x,capY-3,t[3]);

 }
 return b;
}
export function paintGarment(id:string,direction:number,col:number,action:HeroAction):Uint8ClampedArray|null{
 const visual=WEARABLE_VISUALS[id==='bark_vest'?'bark_coat':id];return visual?drawGarment(visual,heroPose(direction,col,action)):null;
}
/** Immutable face/hair identity, never repainted when changing a garment. */
export function paintBase(hero:AvatarId,direction:number,col:number,action:HeroAction):Uint8ClampedArray{
 const p=heroPose(direction,col,action),b=anatomy(hero,p);blit(b,heroHead(hero,p.direction),...p.head);return b;
}
/** Small task props share the hand sockets and pixel grid of the equipment rig. */
function farmProps(b:Uint8ClampedArray,p:HeroPose,action:HeroAction,col:number){
 const h=p.handR,f=p.direction===2||p.direction===3?-1:1,c=col%4;
 if(action==='sow'){
  const a=p.handL;ellipse(b,a[0],a[1]+3,5,6,ink);ellipse(b,a[0],a[1]+3,4,5,color('#a77d49'));line(b,[a[0]-3,a[1]],[a[0]+3,a[1]],1,color('#dfc28b'));
  if(c===1||c===2)for(let i=0;i<3;i++)ellipse(b,h[0]+f*(i*3+2),h[1]+3+i*3,1,1,color('#e9cc7c'));
  }else if(action==='feed'){
  const a=p.handL;ellipse(b,a[0],a[1]+3,6,4,ink);ellipse(b,a[0],a[1]+2,5,3,color('#af8853'));line(b,[a[0]-4,a[1]],[a[0]+4,a[1]],1,color('#e8cc8c'));
  if(c===1||c===2)for(let i=0;i<4;i++)put(b,h[0]+f*(2+i*2),h[1]+3+i*2,color('#e7c16b'));
 }else if(action==='till'||action==='build'){
  const raised=c===1,dx=f*(raised?-5:9),dy=raised?-17:13;
  line(b,[h[0]-f*4,h[1]-dy*.3],[h[0]+dx,h[1]+dy],1.6,ink);
  line(b,h,[h[0]+dx,h[1]+dy],.8,color('#b48953'));
  const x=h[0]+dx,y=h[1]+dy;
  if(action==='till'){line(b,[x-f*5,y],[x+f*6,y+2],2.5,ink);line(b,[x-f*4,y],[x+f*5,y+1],1.5,color('#9baaaa'));}
  else {line(b,[x-5,y],[x+5,y],3,ink);line(b,[x-4,y-1],[x+4,y-1],2,color('#adb9b6'));}
 }else if(action==='water'){
  const x=h[0]+f*3,y=h[1]+4;ellipse(b,x-f*5,y-5,4,5,ink);ellipse(b,x-f*5,y-5,2,3,color('#508e91'));
  polygon(b,[[x-6,y-5],[x+6,y-5],[x+5,y+5],[x-5,y+5]],palette(['#284d58','#427985','#74afb3','#acd5cf']));
  line(b,[x+f*5,y],[x+f*13,y-4],2,ink);line(b,[x+f*5,y],[x+f*13,y-4],1,color('#8ec8cc'));
  if(c===1||c===2)for(let i=0;i<4;i++)line(b,[x+f*(14+i),y-2+i*3],[x+f*(15+i),y+i*3],.6,color('#a5e5e8'));
 }
}
export function paintHero(hero:AvatarId,direction:number,col:number,action:HeroAction,equipped:HeroOutfit={}):Uint8ClampedArray{
 const p=heroPose(direction,col,action),b=anatomy(hero,p),outfit={...defaultOutfit(hero),...equipped};
 for(const slot of ['feet','legs','body'] as const){const visual=WEARABLE_VISUALS[outfit[slot]??''];if(visual)blit(b,drawGarment(visual,p,hero));}
 hands(b,p,skin(hero));blit(b,heroHead(hero,p.direction),...p.head);
 const hat=WEARABLE_VISUALS[outfit.head??''];if(hat)blit(b,drawGarment(hat,p,hero));
 if(['jump','fall','chop','mine','pick','bow','cast','fish_cast','build','till'].includes(action))raisedArms(b,p,hero,WEARABLE_VISUALS[outfit.body??'']);
 farmProps(b,p,action,col);
 return b;
}
export function paintPortrait(hero:AvatarId):Uint8ClampedArray{return paintHero(hero,0,0,'walk');}
/** Emit only the visible embroidered pixels; never recolor skin, face or hair. */
export function paintOutfitGlow(hero:AvatarId,direction:number,col:number,action:HeroAction,equipped:HeroOutfit,pixels=paintHero(hero,direction,col,action,equipped)){
 const glow=empty();
 for(const slot of ['head','body','legs','feet']as const){const id=equipped[slot];if(!id?.startsWith('moonweave_'))continue;const garment=paintGarment(id,direction,col,action);if(!garment)continue;
  for(let i=0;i<glow.length;i+=4){if(!garment[i+3]||pixels[i]!==garment[i]||pixels[i+1]!==garment[i+1]||pixels[i+2]!==garment[i+2])continue;
   const r=garment[i],g=garment[i+1],b=garment[i+2],cyan=b>r*1.12&&g>r*1.1&&g>180,gold=r===215&&g===189&&b===124||r===255&&g===243&&b===200;
   if(cyan||gold){glow[i]=r;glow[i+1]=g;glow[i+2]=b;glow[i+3]=255;}
  }
 }
 return glow;
}

export function unityAnatomy(hero:AvatarId,d:number,c:number,a:HeroAction){return anatomy(hero,heroPose(d,c,a));}
export function unityHands(hero:AvatarId,d:number,c:number,a:HeroAction){const b=empty();hands(b,heroPose(d,c,a),skin(hero));return b;}
export function unityForeground(hero:AvatarId,d:number,c:number,a:HeroAction,body:string){const b=empty(),p=heroPose(d,c,a);if(['jump','fall','chop','mine','pick','bow','cast','fish_cast','build','till'].includes(a))raisedArms(b,p,hero,WEARABLE_VISUALS[body]);farmProps(b,p,a,c);return b;}
