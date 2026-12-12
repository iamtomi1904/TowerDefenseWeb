import * as THREE from 'three';
import {TerrainField} from './terrain.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
import {CHAPTER_ART} from './chapter-art.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
export const MEMORY_RELICS=[{x:-12,z:-8,art:'lm_council_table',text:'Những bàn tay cùng khắc vào đá. Mỗi dấu ấn giữ một phần ký ức của rừng.'},{x:12,z:-8,art:'furn_rune_pillar',text:'Ánh lam chảy qua làng, qua ruộng và những mái nhà. Mạch sống nhờ được chăm sóc.'},{x:0,z:-22,art:'furn_rune_bench',text:'Một hạt giống còn nằm trong lòng rễ. Có người vẫn đang chờ người gieo trở lại.'}] as const;
export function memoryWalkable(x:number,z:number){return Math.abs(x)<3&&z>-26&&z<17||Math.abs(z+8)<3&&Math.abs(x)<18||MEMORY_RELICS.some(p=>Math.abs(x-p.x)<5&&Math.abs(z-p.z)<5);}
function memoryFrame(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d');
 if(!ctx)return '';
 ctx.fillStyle='#523b26';
 ctx.fillRect(0,0,64,4);ctx.fillRect(0,60,64,4);
 ctx.fillRect(0,0,4,64);ctx.fillRect(60,0,4,64);
 for(const [x,y] of [[0,0],[64,0],[0,64],[64,64]]){
   ctx.save();ctx.translate(x,y);ctx.scale(x?-1:1,y?-1:1);
   ctx.fillStyle='#8a6a40';
   for(const [a,b,w,h] of [[3,3,16,2],[3,3,2,16],[5,5,4,4],[8,8,4,3],[11,10,4,3],[14,12,5,2],[9,11,3,6],[11,16,3,4],[13,7,2,4],[16,5,2,3],[5,14,4,2]])ctx.fillRect(a,b,w,h);
   ctx.fillStyle='#c6a574';
   for(const [a,b] of [[4,4],[8,7],[12,10],[16,12],[11,16]])ctx.fillRect(a,b,2,2);
   ctx.restore();
 }
 return 'url('+canvas.toDataURL()+')';
}
export class ChapterMemory{
 readonly root=new THREE.Group();readonly terrain:TerrainField;private cards:THREE.Mesh[]=[];private textures:THREE.Texture[]=[];private geometries:THREE.BufferGeometry[]=[];private materials:THREE.Material[]=[];private hud=document.createElement('div');private veil=document.createElement('div');
 constructor(field:TerrainField,private game:AdventureSession){this.terrain=new TerrainField({...field.preset,forestLandscape:false,chapterOne:false,waterLevel:-100},field.seed);this.terrain.heightAt=(x,z)=>memoryWalkable(x,z)?0:20;const geo=new THREE.BoxGeometry(1.97,.4,1.97),mat=new THREE.MeshLambertMaterial({color:'#b68c62'}),points:{x:number;z:number}[]=[];for(let x=-18;x<=18;x+=2)for(let z=-26;z<=16;z+=2)if(memoryWalkable(x,z))points.push({x,z});const tiles=new THREE.InstancedMesh(geo,mat,points.length),m=new THREE.Matrix4();points.forEach((p,i)=>tiles.setMatrixAt(i,m.makeTranslation(p.x,-.2,p.z)));this.root.add(tiles);this.geometries.push(geo);this.materials.push(mat);
  for(const p of MEMORY_RELICS){const art=(CHAPTER_ART as Record<string,{world:string;foot:number}>)[p.art];if(!art)continue;const load=(url:string,data=false)=>{const t=new THREE.TextureLoader().load(url);t.colorSpace=data?THREE.NoColorSpace:THREE.SRGBColorSpace;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;this.textures.push(t);return t;},g=new THREE.PlaneGeometry(5,5);g.translate(0,5*(art.foot-.5),0);const material=createLitSpriteMaterial(load(art.world),load(art.world.replace('.png','-normal.png'),true));material.color.set('#e3bc85');const mesh=new THREE.Mesh(g,material);mesh.layers.set(1);mesh.position.set(p.x,0,p.z);this.root.add(mesh);this.cards.push(mesh);this.geometries.push(g);this.materials.push(material);}
  const light=new THREE.PointLight('#ffdb99',12,70,1);light.position.set(0,8,-5);light.layers.enable(1);this.root.add(light);this.hud.className='chapter-memory-hud';this.hud.hidden=true;this.veil.className='chapter-memory-veil';this.veil.hidden=true;this.veil.setAttribute('aria-hidden','true');this.veil.style.borderImageSource=memoryFrame();document.body.append(this.hud,this.veil);
 }
 interact(p:Point){const g=this.game;if(!g.story.dream.active)return false;const i=MEMORY_RELICS.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<4);if(i>=0){if(!g.story.dream.visited.includes(i))g.story.dream.visited.push(i);g.chapter.notices.push(MEMORY_RELICS[i].text);if(g.story.dream.visited.length===3)g.chapter.leaveDream(true);}else if(Math.hypot(p.x,p.z-12)<4)g.chapter.leaveDream(false);else g.chapter.notices.push('Gần một dấu tích, bấm G để nhớ lại. Lối về ở phía nam.');return true;}
 update(camera:THREE.Camera){const d=this.game.story.dream;this.root.visible=d.active;this.hud.hidden=!d.active;this.veil.hidden=!d.active;if(!d.active)return;this.hud.textContent='KÝ ỨC LAM ẤN · '+Math.ceil(d.remaining)+' giây · '+d.visited.length+'/3 dấu tích · G: nhớ lại / trở về';for(const m of this.cards)camera.getWorldQuaternion(m.quaternion);}
 dispose(){this.hud.remove();this.veil.remove();this.geometries.forEach(g=>g.dispose());this.materials.forEach(m=>m.dispose());this.textures.forEach(t=>t.dispose());this.root.removeFromParent();}
}
