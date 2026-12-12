import * as THREE from 'three';
export type GamePointerState='move'|'pickup'|'harvest'|'attack'|'interact'|'build'|'blocked'|'water';
const COLOURS:Record<GamePointerState,string>={move:'#edcc85',pickup:'#ffd969',harvest:'#8de0ae',attack:'#ef8a76',interact:'#95dce8',build:'#9ae4a2',blocked:'#ec857e',water:'#a0dce9'};
/** Native pixel cursor + a small, hollow ground reticle. No opaque tile fill or wireframe cube. */
export class GamePointer {
 readonly root=new THREE.Group();private material=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:THREE.DoubleSide,alphaTest:.1});
 private mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15),this.material);private state:GamePointerState|'hidden'='hidden';
 private maps=new Map<GamePointerState,THREE.CanvasTexture>();private native=new Map<GamePointerState,string>();private clicked=-Infinity;
 constructor(private element:HTMLElement){this.mesh.rotation.x=-Math.PI/2;this.mesh.renderOrder=4;this.root.add(this.mesh);this.root.visible=false;this.root.name='game-pointer';}
 private textures(state:GamePointerState){
  const colour=COLOURS[state],canvas=document.createElement('canvas');canvas.width=canvas.height=32;const c=canvas.getContext('2d')!;
  // Dark outer brackets and a one-pixel lit inset remain visible on sand, grass and snow.
  const corners=[[3,3,1,1],[28,3,-1,1],[3,28,1,-1],[28,28,-1,-1]];
  c.fillStyle='#23362e';for(const [x,y,dx,dy]of corners){c.fillRect(x+(dx<0?-9:0)-1,y-1,11,4);c.fillRect(x-1,y+(dy<0?-9:0)-1,4,11);}
  c.fillStyle=colour;for(const [x,y,dx,dy]of corners){c.fillRect(x+(dx<0?-8:0),y,9,1);c.fillRect(x,y+(dy<0?-8:0),1,9);}
  if(state==='attack'||state==='blocked'){c.fillRect(12,12,2,2);c.fillRect(14,14,2,2);c.fillRect(16,16,2,2);c.fillRect(18,18,2,2);c.fillRect(18,12,2,2);c.fillRect(16,14,2,2);c.fillRect(14,16,2,2);c.fillRect(12,18,2,2);}
  else {c.fillRect(15,14,2,4);c.fillRect(14,15,4,2);}
  const map=new THREE.CanvasTexture(canvas);map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;map.colorSpace=THREE.SRGBColorSpace;this.maps.set(state,map);
  const pointer=document.createElement('canvas');pointer.width=pointer.height=32;const p=pointer.getContext('2d')!;
  const arrow=['X','XX','XOX','XOOX','XOOOX','XOOOOX','XOOOOOX','XOOOOOOX','XOOOOOOOX','XOOOOXXXXX','XOOXOX','XOX OX','XX  XOX','X   XOX','     XX'];
  for(const [y,row]of arrow.entries())for(let x=0;x<row.length;x++)if(row[x]!==' '){p.fillStyle=row[x]==='X'?'#192c28':x<=2?colour:'#f4e5bb';p.fillRect(2+x*2,1+y*2,2,2);}
  if(!['move','water'].includes(state)){
   p.fillStyle='#20352d';p.fillRect(20,20,11,11);p.fillStyle=colour;
   if(state==='pickup'){p.fillRect(22,25,7,4);p.fillRect(23,22,5,1);p.fillRect(22,23,1,2);p.fillRect(28,23,1,2);}
   else if(state==='harvest'){p.fillRect(25,22,2,8);p.fillRect(22,22,6,3);p.fillRect(27,23,2,3);}
   else if(state==='attack'){for(let i=0;i<6;i++)p.fillRect(23+i,28-i,2,2);p.fillRect(22,26,5,1);}
   else if(state==='interact'){p.fillRect(22,22,7,5);p.fillRect(23,27,2,2);p.fillStyle='#20352d';p.fillRect(24,24,1,1);p.fillRect(27,24,1,1);}
   else if(state==='build'){p.fillRect(22,23,7,3);p.fillRect(25,26,2,4);}
   else for(let i=0;i<7;i++){p.fillRect(22+i,22+i,1,1);p.fillRect(28-i,22+i,1,1);}
  }
  this.native.set(state,`url("${pointer.toDataURL('image/png')}") 3 2, crosshair`);
 }
 click(time:number){this.clicked=time;}
 update(point:{x:number;y:number;z:number},state:GamePointerState,visible:boolean,time:number,pixelsPerUnit=16){
  this.root.visible=visible;if(!visible){if(this.state!=='hidden'){this.element.style.cursor='auto';this.state='hidden';}return;}
  if(state!==this.state){if(!this.maps.has(state))this.textures(state);this.material.map=this.maps.get(state)!;this.material.needsUpdate=true;this.element.style.cursor=this.native.get(state)!;this.state=state;}
  this.root.position.set(point.x,point.y+.055,point.z);this.mesh.scale.setScalar(state==='build'||state==='blocked'?3.4:Math.max(1,16/(1.15*pixelsPerUnit)));this.material.opacity=time-this.clicked<.2?1:.88;
 }
 hide(){this.root.visible=false;if(this.state!=='hidden'){this.state='hidden';this.element.style.cursor='auto';}}
 dispose(){this.mesh.geometry.dispose();this.material.dispose();for(const t of this.maps.values())t.dispose();this.root.removeFromParent();this.element.style.cursor='';}
}
