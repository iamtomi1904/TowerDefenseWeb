import type * as THREE from 'three';
import {sceneColors,type PixelRect} from './scene-color.ts';
/** Explicit debug sampling after presentation; no framebuffer readback on ordinary frames. */
export class SceneColorReview {
 private pending=false;private settleFrames=0;private output=document.createElement('output');private samples:unknown[]=[];
 constructor(private renderer:THREE.WebGLRenderer,private context:()=>unknown,private ready:()=>boolean=()=>true){
  const menu=document.querySelector('#adventure-menu .menu-card')!;this.output.id='scene-color-readout';this.output.style.display='block';this.output.style.whiteSpace='pre-wrap';
  const measure=document.createElement('button');measure.id='measure-scene-color';measure.textContent='Đo màu cảnh hiện tại';measure.onclick=()=>{this.pending=true;this.settleFrames=10;this.output.textContent='Đang chờ khung hình…';};
  const download=document.createElement('button');download.textContent='Tải số đo màu';download.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({method:'sRGB HSV; green hue 0.17–0.45; visible HUD rectangles excluded',samples:this.samples},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='rung-khoi-nguyen-mau-canh.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};menu.append(measure,this.output,download);
 }
 afterRender(){if(!this.pending)return;if(!this.ready()||this.settleFrames-->0)return;this.pending=false;
  const canvas=this.renderer.domElement,rect=canvas.getBoundingClientRect(),w=canvas.width,h=canvas.height,excluded:PixelRect[]=[];
  // Menus are DOM overlays, absent from the framebuffer. Exclude occupied HUD areas anyway.
  for(const el of document.querySelectorAll<HTMLElement>('.game-header,.game-footer,.quest-panel,#resource-feed,#build-hint,#enter-house,#realm-toggle,#map-toggle,.farm-controls,.arrange-controls,#pickup-feed')){
   if(!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')continue;const r=el.getBoundingClientRect();excluded.push({x:(r.x-rect.x)/rect.width*w,y:(r.y-rect.y)/rect.height*h,width:r.width/rect.width*w,height:r.height/rect.height*h});
  }
  const pixels=new Uint8Array(w*h*4),gl=this.renderer.getContext();gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  const result=sceneColors(pixels,w,h,excluded,true),sample={...result,width:w,height:h,context:this.context(),excluded};this.samples.push(sample);
  this.output.textContent='Mẫu '+this.samples.length+' · V '+result.meanValue.toFixed(3)+' · S '+result.meanSaturation.toFixed(3)+' · Xanh '+result.greenPercent.toFixed(1)+'% · '+result.pixels+' pixel · '+(result.passes?'ĐẠT':'CHƯA ĐẠT');
 }
}
