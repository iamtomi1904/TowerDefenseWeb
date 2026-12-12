import * as THREE from 'three';
import type {SpriteFrame} from './sprite-assets.ts';

type Trade = 'merchant' | 'smith' | 'elder';
const frames = new Map<string, SpriteFrame>();
const cloth = {merchant:'#59927b', smith:'#a85a40', elder:'#82729e'};
const heads = {
  merchant:['...hhhh...', '..hHHHHh..', '.hhhhhhhh.'],
  smith:   ['...hhhh...', '..hHHHHh..', '..hhhHHh..'],
  elder:   ['....hh....', '...hHHh...', '..hHHHHh..']
};
const bodies = {
  merchant:['..cccccc..','.cCcsCCCc.','.cCscCCCc.','.fcbbbCcf.','..cbbBc...'],
  smith:   ['..cccccc..','.fcbbbcCf.','.ffbBbbff.','..cbBbbc..','..cbbbbc..'],
  elder:   ['..cccccc..','.cCsCsCcc.','.cCCsCCcc.','.fcCsCCcf.','..ccsccc..']
};

export function villageFrame(role:Trade, direction:number, step:number, working:boolean):SpriteFrame {
  const key = [role,direction,step,working].join('/');
  const cached = frames.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const palette:Record<string,string> = {h:'#463a3a',H:role==='elder'?'#e1d8cb':role==='merchant'?'#e7bb71':'#765647',
    c:cloth[role],C:role==='smith'?'#c58155':role==='elder'?'#b49aba':'#8cbb93',
    f:'#dca97e',e:'#3f333a',s:'#ecc881',b:'#634535',B:'#a17348'};
  const faces = direction===2 ? ['..hhhhhh..','..hHHHhh..','...hhhh...'] :
    direction===1 ? ['..hhffef..','..hhfffff.','...hfff...'] :
    ['..hffffh..','..feffef..','...ffff...'];
  const rows = [...heads[role],...faces,...bodies[role]];
  const bob = step===1 || step===3 ? -1 : 0;
  rows.forEach((row,y)=>[...row].forEach((pixel,x)=>{
    if (pixel==='.') return;
    if (direction===2 && 'bsB'.includes(pixel)) pixel='c';
    ctx.fillStyle=palette[pixel];
    ctx.fillRect(6+x*2,3+y*2+bob,2,2);
  }));
  ctx.fillStyle='#514447';
  ctx.fillRect(11,24+bob,4,4+(step===1?1:0));
  ctx.fillRect(17,24+bob,4,4+(step===3?1:0));
  if (working && direction!==2) {
    const lift = step===1 ? -2 : 0;
    ctx.fillStyle='#76533d';
    ctx.fillRect(23,17+lift,2,role==='elder'?12:6);
    ctx.fillStyle=role==='smith'?'#8c99a4':'#e1b76e';
    ctx.fillRect(21,16+lift,role==='smith'?7:4,role==='merchant'?5:3);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalData = new Uint8Array([128,128,255,255]);
  const normalMap = new THREE.DataTexture(normalData,1,1);
  normalMap.needsUpdate=true;
  map.minFilter=map.magFilter=THREE.NearestFilter;
  map.generateMipmaps=false;
  const result={map,normalMap};
  frames.set(key,result);
  return result;
}
