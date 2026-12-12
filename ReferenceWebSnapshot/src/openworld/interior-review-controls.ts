import * as THREE from 'three';
import {ConstructionView} from './construction-view.ts';
import {CATALOG_FURNITURE} from './catalog-data.ts';
import type {AdventureSession} from './adventure-session.ts';
/** Uses the game placement rules with an ephemeral review session; never writes storage. */
export class InteriorReviewControls {
 readonly root=new THREE.Group();private view=new ConstructionView();private controls=document.createElement('div');private select=document.createElement('select');private status=document.createElement('span');private armed=false;private enabled=false;private ray=new THREE.Raycaster();private plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);private point=new THREE.Vector3();
 constructor(private session:AdventureSession,canvas:HTMLCanvasElement,private camera:THREE.Camera,private player:()=>THREE.Vector3,private changed:()=>void){
  this.root.add(this.view.root);this.controls.className='interior-review-controls';Object.assign(this.controls.style,{position:'fixed',left:'12px',bottom:'52px',zIndex:'3',display:'flex',gap:'8px',alignItems:'center',padding:'8px',background:'#15362fee',color:'#f1dfac',border:'1px solid #9d8753'});
  this.select.setAttribute('aria-label','Đồ nội thất xem thử');const move=document.createElement('button');move.textContent='Di chuyển thử';const cancel=document.createElement('button');cancel.textContent='Hủy di chuyển';
  move.onclick=()=>{this.armed=true;this.status.textContent='Rê chuột trên sàn · xanh: đặt được · đỏ: vướng';};cancel.onclick=()=>this.cancel();this.select.onchange=()=>{this.armed=false;this.view.showPreview('',null,0,false);this.status.textContent='Đã chọn '+this.select.selectedOptions[0]?.textContent;};
  this.status.setAttribute('role','status');this.controls.append(this.select,move,cancel,this.status);document.body.append(this.controls);
  const hover=(e:PointerEvent)=>{if(!this.enabled||!this.armed)return null;const bounds=canvas.getBoundingClientRect();this.ray.setFromCamera(new THREE.Vector2((e.clientX-bounds.left)/bounds.width*2-1,1-(e.clientY-bounds.top)/bounds.height*2),this.camera);if(!this.ray.ray.intersectPlane(this.plane,this.point)){this.view.showPreview('',null,0,false);return null;}const preview=this.session.interiorMovePreview(this.select.value,this.point,this.player());if(preview)this.view.showPreview(preview.kind,preview.point,preview.rotation,preview.valid,true);return preview;};
  canvas.addEventListener('pointermove',hover);canvas.addEventListener('pointerleave',()=>this.view.showPreview('',null,0,false));
  canvas.addEventListener('click',e=>{const preview=hover(e);if(!preview)return;if(!preview.valid){this.status.textContent='Ô bị vướng, ngoài tầm hoặc chắn lối cửa';return;}this.status.textContent=this.session.moveFurniture(this.select.value,{...preview.point},this.player(),{heightAt:()=>0,waterLevel:-1,blocked:()=>false});this.changed();this.armed=false;this.view.showPreview('',null,0,false);});
 }
 private cancel(){this.armed=false;this.view.showPreview('',null,0,false);this.status.textContent='Chỉ thay đổi cảnh xem thử · không lưu thế giới';}
 show(enabled:boolean){this.enabled=enabled;this.controls.hidden=!enabled;this.controls.style.display=enabled?'flex':'none';this.select.replaceChildren();for(const o of this.session.homestead.interior.objects){const option=document.createElement('option');option.value=o.id;option.textContent=CATALOG_FURNITURE[o.kind].name;this.select.append(option);}this.cancel();}
}
