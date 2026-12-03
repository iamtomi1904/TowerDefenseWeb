import {defaultOutfit,type AvatarId,type ClothSlot} from './avatar.ts';
import {heroHead,HERO_HEAD_ANCHORS} from './hero-head-pixels.ts';
import {heroPose,HERO_CELL,type HeroPose,type HeroAction,type Joint} from './hero-poses.ts';

export const DOLL=HERO_CELL;
type Color=readonly [number,number,number,number];
type Palette=readonly [Color,Color,Color,Color];
export type HeroOutfit=Partial<Record<ClothSlot,string>>;
type Cut='plain'|'leaves'|'bark'|'quilt'|'fur';
export interface WearableVisual {slot:ClothSlot;colors:readonly [string,string,string,string];cut:Cut}
const ink:Color=[40,34,30,255];
const color=(hex:string):Color=>{const n=parseInt(hex.slice(1),16);return [n>>16&255,n>>8&255,n&255,255];};
const palette=(values:WearableVisual['colors']):Palette=>values.map(color) as unknown as Palette;

/** Add an item definition once. It fits both heroes, every view and every action. */
export const WEARABLE_VISUALS:Record<string,WearableVisual>={
 basic_shirt:{slot:'body',colors:['#766b53','#b8ac88','#e4d8b8','#fff0d0'],cut:'plain'},
 basic_trousers:{slot:'legs',colors:['#423a33','#645449','#8a7460','#b69b7c'],cut:'plain'},
 basic_boots:{slot:'feet',colors:['#38271e','#62432b','#916340','#bb9164'],cut:'plain'},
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
function bone(b:Uint8ClampedArray,a:Joint,z:Joint,r:number,p:Palette){line(b,a,z,r+1,ink);line(b,a,z,r,p[1]);line(b,[a[0]-1,a[1]],[z[0]-1,z[1]],Math.max(1,r-1),p[2]);}
function chain(b:Uint8ClampedArray,points:Joint[],r:number,p:Palette){
 for(let i=1;i<points.length;i++)line(b,points[i-1],points[i],r+1,ink);
 for(let i=1;i<points.length;i++)line(b,points[i-1],points[i],r,p[1]);
 for(let i=1;i<points.length;i++)line(b,[points[i-1][0]-1,points[i-1][1]],[points[i][0]-1,points[i][1]],Math.max(1,r-1),p[2]);
}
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
const skin=(hero:AvatarId):Palette=>palette(hero==='lam'?['#b57960','#d99e7e','#f1c5a3','#ffddbd']:['#925b40','#bc8057','#e1aa7c','#f4caa3']);
const empty=()=>new Uint8ClampedArray(DOLL*DOLL*4);
function blit(dst:Uint8ClampedArray,src:Uint8ClampedArray,dx=0,dy=0){for(let y=0;y<DOLL;y++)for(let x=0;x<DOLL;x++){const i=(y*DOLL+x)*4;if(src[i+3])put(dst,x+dx,y+dy,[src[i],src[i+1],src[i+2],src[i+3]]);}}
function hand(b:Uint8ClampedArray,h:Joint,s:Palette){ellipse(b,h[0],h[1],3,4,ink);ellipse(b,h[0],h[1]-.5,2.5,3,s[2]);put(b,h[0]-1,h[1]-2,s[3]);put(b,h[0]+1,h[1]+2,s[1]);}
function hands(b:Uint8ClampedArray,p:HeroPose,s:Palette){for(const h of [p.handL,p.handR])hand(b,h,s);}
/** Raised forearms pass in front of hair; the head remains an immutable identity layer. */
function raisedArms(b:Uint8ClampedArray,p:HeroPose,hero:AvatarId,visual:WearableVisual|undefined){
 const s=skin(hero);
 for(const side of ['L','R'] as const){
  const e=p[`elbow${side}`],h=p[`hand${side}`];if(h[1]>p.shoulderR[1]+5)continue;
  bone(b,e,h,2.5,s);
  if(visual){const t=palette(visual.colors),cuff:Joint=[e[0]+(h[0]-e[0])*.42,e[1]+(h[1]-e[1])*.42];bone(b,e,cuff,3.7,t);line(b,[cuff[0]-2,cuff[1]],[cuff[0]+2,cuff[1]],.6,t[3]);}
  hand(b,h,s);
 }
}
function anatomy(hero:AvatarId,p:HeroPose){const b=empty(),s=skin(hero);for(const side of ['L','R'] as const){bone(b,p[`hip${side}`],p[`knee${side}`],3,s);bone(b,p[`knee${side}`],p[`foot${side}`],2.5,s);bone(b,p[`shoulder${side}`],p[`elbow${side}`],3,s);bone(b,p[`elbow${side}`],p[`hand${side}`],2.5,s);}ellipse(b,p.neck[0],p.neck[1]+4,4,7,s[2]);hands(b,p,s);return b;}

function drawGarment(visual:WearableVisual,p:HeroPose,hero:AvatarId='lam'):Uint8ClampedArray{
 const b=empty(),t=palette(visual.colors),cx=p.waist[0],y=p.waist[1];
 if(visual.slot==='feet')for(const side of ['L','R'] as const){
  const f=p[`foot${side}`],ankle:Joint=[f[0],f[1]-7];bone(b,ankle,f,3.3,t);ellipse(b,f[0]+(p.side?p.facing:0),f[1],5,3,ink);ellipse(b,f[0]+(p.side?p.facing:0),f[1]-.5,4,2,t[2]);line(b,[f[0]-3,f[1]+2],[f[0]+4,f[1]+2],.5,t[0]);
  for(let j=0;j<3;j++)line(b,[f[0]-1,f[1]-6+j*2],[f[0]+1,f[1]-5+j*2],.5,t[3]);
 }
 else if(visual.slot==='legs'){
  polygon(b,[[cx-8,y-3],[cx+8,y-3],[cx+8,y+6],[cx-8,y+6]],t,visual.cut);
  for(const side of ['L','R'] as const){const a=p[`hip${side}`],k=p[`knee${side}`],f=p[`foot${side}`];chain(b,[a,k,[f[0],f[1]-6]],3.5,t);line(b,[k[0]+2,k[1]-2],[f[0]+2,f[1]-7],.5,t[1]);}
 }else if(visual.slot==='body'){
  const half=p.side?8:12,top=p.neck[1],hem=y+(visual.cut==='fur'?3:1);
  polygon(b,[[cx-half+2,top],[cx+half-2,top],[cx+half,hem],[cx-half,hem]],t,visual.cut);
  for(const side of ['L','R'] as const){const a=p[`shoulder${side}`],e=p[`elbow${side}`],h=p[`hand${side}`];const cuff:Joint=[e[0]+(h[0]-e[0])*.42,e[1]+(h[1]-e[1])*.42];chain(b,[a,e,cuff],3.7,t);line(b,[cuff[0]-2,cuff[1]],[cuff[0]+2,cuff[1]],.6,t[3]);}
  if(!p.back){line(b,[cx,top+1],[cx,hem-1],.5,t[1]);for(let j=0;j<3;j++){put(b,cx+2,top+5+j*5,t[0]);put(b,cx+2,top+4+j*5,t[3]);}line(b,[cx-4,top],[cx,top+4],.7,t[0]);line(b,[cx,top+4],[cx+4,top],.7,t[3]);}
  line(b,[cx-half+1,hem-2],[cx+half-1,hem-2],.5,t[1]);
  if(visual.cut==='leaves')for(let x=cx-half+2;x<cx+half;x+=5)polygon(b,[[x,hem-3],[x+4,hem-3],[x+2,hem+2]],t,'plain');
  if(visual.cut==='fur')for(let x=cx-half+2;x<cx+half;x+=4)ellipse(b,x,top+1,3,2,t[3]);
 }else{
  const crown=HERO_HEAD_ANCHORS[hero][p.direction].crown,cy=crown[1]+p.head[1],hx=crown[0]+p.head[0],rx=p.side?19:24;
  ellipse(b,hx,cy,rx,13,ink);ellipse(b,hx,cy,rx-1,12,t[1]);ellipse(b,hx-3,cy-3,rx-5,8,t[2]);
  line(b,[hx-rx,cy+8],[hx+rx,cy+8],1.4,ink);line(b,[hx-rx+1,cy+7],[hx+rx-1,cy+7],1,t[3]);
  for(let x=hx-rx+4;x<hx+rx-3;x+=7)put(b,x,cy-4,t[3]);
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
export function paintHero(hero:AvatarId,direction:number,col:number,action:HeroAction,equipped:HeroOutfit={}):Uint8ClampedArray{
 const p=heroPose(direction,col,action),b=anatomy(hero,p),outfit={...defaultOutfit(hero),...equipped};
 for(const slot of ['legs','feet','body'] as const){const visual=WEARABLE_VISUALS[outfit[slot]??''];if(visual)blit(b,drawGarment(visual,p,hero));}
 hands(b,p,skin(hero));blit(b,heroHead(hero,p.direction),...p.head);
 const hat=WEARABLE_VISUALS[outfit.head??''];if(hat)blit(b,drawGarment(hat,p,hero));
 if(['chop','mine','pick','bow','cast','fish_cast'].includes(action))raisedArms(b,p,hero,WEARABLE_VISUALS[outfit.body??'']);
 return b;
}
export function paintPortrait(hero:AvatarId):Uint8ClampedArray{return paintHero(hero,0,0,'walk');}
