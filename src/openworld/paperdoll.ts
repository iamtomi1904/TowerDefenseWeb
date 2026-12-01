import * as THREE from 'three';
import {weaponFrame,type SpriteFrame,type SpriteAction} from './sprite-assets.ts';
const cache=new Map<string,SpriteFrame>();
/** Runtime sprite composition uses the painted garment as fabric, with pose-specific seams and limbs. */
export function garmentFrame(id:string,slot:'head'|'body'|'legs'|'feet',direction:number,col:number,action:SpriteAction):SpriteFrame|null{
 const key=[id,slot,direction,col,action].join(':');const existing=cache.get(key);if(existing)return existing;const source=weaponFrame(id==='bark_vest'?'bark_coat':id);if(!source)return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d')!;c.imageSmoothingEnabled=false;
 const cloth=slot==='feet'?['#956e49','#d1ad72','#4b3529']:id.startsWith('leaf')?['#688743','#a7c96c','#334936']:id.startsWith('bark')?['#99603d','#c18d55','#4b362c']:id.startsWith('padded')?['#9a7552','#d2b086','#504332']:['#afa27c','#e5d8ad','#60573e'];
 const swing=[-1,1,1,-1][col],bob=(action==='walk'||action==='run')&&col%2?-1:0,attack=action==='attack'&&col===2?2:0,side=direction===1,back=direction===2;
 const rect=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y+bob,w,h);};
 const fabric=(x:number,y:number,w:number,h:number)=>c.drawImage(source.map.image as CanvasImageSource,12/64*192,6/64*192,40/64*192,52/64*192,x,y+bob,w,h);
 if(slot==='head'){const x=side?26:23,w=side?14:18;fabric(x,10,w,10);rect(x-2,19,w+4,3,cloth[2]);rect(x+2,11,w-4,2,cloth[1]);if(back)rect(x+2,14,w-4,5,cloth[0]);}
 if(slot==='body'){const x=side?27:23,w=side?12:18;rect(x-1,30,w+2,14,cloth[2]);rect(x,29,w,13,cloth[0]);fabric(x+1,30,w-2,10);rect(x+2,30,w-4,2,cloth[1]);if(back)rect(x+3,32,w-6,8,cloth[0]);else rect(side?x+2:31,32,2,9,cloth[2]);for(const sign of [-1,1]){if(side&&sign<0)continue;const armX=side?36:sign<0?20:40,dy=sign*swing+attack;rect(armX,31+dy,4,9,cloth[0]);rect(armX,31+dy,2,5,cloth[1]);}}
 if(slot==='legs'){for(const sign of [-1,1]){const x=side?29+sign*2:sign<0?25:34,dy=sign*swing;rect(x-1,42+dy,7,9,cloth[2]);rect(x,42+dy,5,8,cloth[0]);rect(x,42+dy,2,7,cloth[1]);}}
 if(slot==='feet'){for(const sign of [-1,1]){const x=side?28+sign*3:sign<0?23:34,dy=sign*swing;rect(x,50+dy,8,4,cloth[2]);rect(x+1,49+dy,6,3,cloth[0]);rect(x+1,49+dy,5,1,cloth[1]);}}
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;
 const n=document.createElement('canvas');n.width=n.height=64;const nc=n.getContext('2d')!;nc.drawImage(canvas,0,0);nc.globalCompositeOperation='source-in';nc.fillStyle='#8080ff';nc.fillRect(0,0,64,64);const normalMap=new THREE.CanvasTexture(n);normalMap.colorSpace=THREE.NoColorSpace;normalMap.magFilter=normalMap.minFilter=THREE.NearestFilter;normalMap.generateMipmaps=false;
 const frame={map,normalMap};cache.set(key,frame);return frame;
}
