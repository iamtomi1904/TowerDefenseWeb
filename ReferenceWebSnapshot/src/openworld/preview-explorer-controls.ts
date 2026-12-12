import * as THREE from 'three';
const movementKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ShiftLeft','ShiftRight','Space']);
export function previewMoveInput(keys:ReadonlySet<string>){
 const x=Number(keys.has('KeyA')||keys.has('ArrowLeft'))-Number(keys.has('KeyD')||keys.has('ArrowRight'));
 const y=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
 const length=Math.hypot(x,y)||1;return {x:x/length,y:y/length,sprint:keys.has('ShiftLeft')||keys.has('ShiftRight')};
}
/** Ephemeral preview input; deliberately has no save/session or storage access. */
export class PreviewExplorerControls {
 private keys=new Set<string>();private jump=false;private enabled=false;private vector=new THREE.Vector2();
 constructor(canvas:HTMLCanvasElement){
  canvas.tabIndex=0;canvas.setAttribute('aria-label','Cảnh xem trước · dùng WASD hoặc phím mũi tên để đi');canvas.style.outline='none';
  canvas.addEventListener('pointerdown',()=>canvas.focus({preventScroll:true}));
  window.addEventListener('keydown',e=>{const target=e.target as HTMLElement|null;if(!this.enabled||target?.closest('input,select,textarea,button,[contenteditable="true"]')||!movementKeys.has(e.code))return;e.preventDefault();if(e.code==='Space'&&!e.repeat)this.jump=true;this.keys.add(e.code);});
  window.addEventListener('keyup',e=>{this.keys.delete(e.code);});window.addEventListener('blur',()=>this.reset());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.reset();});
 }
 reset(){this.keys.clear();this.jump=false;}
 setEnabled(value:boolean){if(this.enabled!==value)this.reset();this.enabled=value;}
 sample(){const input=previewMoveInput(this.keys),jump=this.jump;this.jump=false;this.vector.set(input.x,input.y);return {move:this.vector,sprint:input.sprint,jump,active:this.vector.lengthSq()>0||jump};}
}
