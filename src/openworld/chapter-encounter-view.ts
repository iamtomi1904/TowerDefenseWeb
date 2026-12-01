import * as THREE from 'three';
import type {ChapterEncounters,ChapterBossId} from './chapter-encounters.ts';
import {CHAPTER_BOSSES} from './chapter-encounters.ts';
import {chapterActorFrame} from './sprite-assets.ts';
import {createLitSpriteMaterial,SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
type Mark = Exclude<import('./chapter-encounters.ts').Telegraph['kind'], 'glob'>;

function drawWarning(kind: Mark) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'white';
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    const dx = x - 23.5, dy = y - 23.5, r = Math.hypot(dx, dy);
    const edge = r >= 21 && r < 24;
    let ink: boolean;
    switch (kind) {
      case 'charge': ink = x < 2 || x >= 46 || Math.abs(y % 14 - (11 - Math.abs(dx) / 2)) < 1.5; break;
      case 'sweep': ink = x < 2 || x >= 46 || Math.abs(dx - Math.sin(y / 5) * 7) < 2 || Math.abs(Math.abs(dx) - y % 12) < 1; break;
      case 'surface': ink = edge || [ [-7, 5, 4], [6, -6, 5], [7, 9, 2] ].some(([a,b,s]) => Math.abs(Math.hypot(dx-a,dy-b)-s)<1); break;
      case 'wave': ink = edge || Math.abs(r - 18 - Math.sin(Math.atan2(dy, dx) * 8)) < 1; break;
      case 'roar': ink = edge || Math.abs(r-15)<1 || Math.abs(r-8)<1; break;
      case 'roots': ink = edge || (r < 21 && Math.abs(Math.sin(Math.atan2(dy,dx)*4 + r/7))*r < 1.5); break;
      case 'tail': ink = edge || (Math.abs(r-15)<1.5 && dy>0); break;
      default: ink = edge || Math.abs(Math.abs(dx)+Math.abs(dy)-8)<1.5;
    }
    if (ink) ctx.fillRect(x, y, 1, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  return texture;
}
export class ChapterEncounterView{
 private mudWave=(()=>{
   const map=new THREE.TextureLoader().load('/openworld-art/v39/spell-mud-wave.png');
   map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;
   map.repeat.x=1/8;return map;
 })();
 private patterns = Object.fromEntries((['charge','roots','surface','wave','roar','tail','sweep','slam'] as Mark[]).map(kind => [kind, drawWarning(kind)])) as Record<Mark, THREE.CanvasTexture>;
 readonly root=new THREE.Group();private actors=new Map<ChapterBossId,THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>>();private auras=new Map<ChapterBossId,THREE.Mesh<THREE.RingGeometry,THREE.MeshBasicMaterial>>();private warnings:THREE.Mesh[]=[];private time=0;
 private glob=new THREE.SphereGeometry(.25,8,6);private circle=new THREE.RingGeometry(.84,1,32);private square=new THREE.PlaneGeometry(1,1);private materials=[new THREE.MeshBasicMaterial({color:'#ed9874',transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}),new THREE.MeshBasicMaterial({color:'#d0eb9f',transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide})];
 private shield=new THREE.Mesh(new THREE.SphereGeometry(3.5,12,8),new THREE.MeshBasicMaterial({color:'#a5e58a',wireframe:true,transparent:true,opacity:.28,depthWrite:false}));private hud=document.createElement('div');
 constructor(){this.root.name='chapter-encounters';this.shield.visible=false;this.root.add(this.shield);this.hud.className='chapter-boss-hud';this.hud.hidden=true;this.hud.innerHTML='<strong></strong><meter min="0" value="1" max="1" aria-label="Máu boss"></meter><small></small>';document.body.append(this.hud);}
 update(encounters:ChapterEncounters,player:{x:number;z:number},camera:THREE.Camera,dt:number,outside:boolean){this.root.visible=outside;this.hud.hidden=true;if(!outside)return;this.time+=dt;
  for(const [kind,b]of encounters.bosses){const d=CHAPTER_BOSSES[kind],relative=Math.atan2(player.x-b.x,player.z-b.z)-Math.atan2(camera.position.x-b.x,camera.position.z-b.z),direction=Math.cos(relative)>.55?0:Math.cos(relative)<-.55?2:1,frame=chapterActorFrame(d.art,b.state==='windup'||b.phase>=2?'act':'walk',direction,b.state==='idle'||b.state==='dead'?0:Math.floor(this.time*(b.state==='windup'||b.phase>=2?6:4))%4,b.hp > 0 ? b.phase : 1);if(!frame)continue;let mesh=this.actors.get(kind);if(!mesh){const g=new THREE.PlaneGeometry(d.size,d.size);g.translate(0,d.size*.39,0);mesh=new THREE.Mesh(g,createLitSpriteMaterial(frame.map,frame.normalMap));mesh.layers.set(SPRITE_LIGHT_LAYER);this.actors.set(kind,mesh);this.root.add(mesh);}const near=Math.hypot(b.x-player.x,b.z-player.z)<45;mesh.visible=(b.hp>0&&b.state!=='dive'||kind==='roots'&&encounters.defeated.has(kind))&&near;const phaseScale=b.hp>0?1+(Math.max(0,b.phase-1)*.045):.65;mesh.scale.set(direction===1&&Math.sin(relative)<0?-phaseScale:phaseScale,phaseScale,1);mesh.position.set(b.x,b.y,b.z);camera.getWorldQuaternion(mesh.quaternion);mesh.material.map=frame.map;mesh.material.normalMap=frame.normalMap;mesh.material.userData.spriteNormalMap=frame.normalMap;mesh.material.color.set(b.flash?'#fff6dc':b.enraged?'#ffb487':b.phase>=2?'#fff0c2':b.bound?'#bfd9ad':'#ffffff');const auraNeeded=mesh.visible&&b.hp>0&&(b.phase>=2||b.enraged);let aura=this.auras.get(kind);if(auraNeeded&&!aura){aura=new THREE.Mesh(new THREE.RingGeometry(d.size*.62,d.size*.7,20),new THREE.MeshBasicMaterial({color:'#efb66d',transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide}));aura.rotation.x=-Math.PI/2;this.auras.set(kind,aura);this.root.add(aura);}if(aura){aura.visible=auraNeeded;aura.position.set(b.x,b.y+.05,b.z);aura.scale.setScalar(1+Math.sin(this.time*5+ b.phase)*.08);aura.rotation.z=this.time*.35;(aura.material as THREE.MeshBasicMaterial).color.set(b.enraged?'#ff805e':b.phase>=3?'#d6a4f2':'#efb66d');(aura.material as THREE.MeshBasicMaterial).opacity=.28+Math.sin(this.time*7)*.08;}if(kind==='roots'){this.shield.visible=mesh.visible&&encounters.shielded(kind);this.shield.position.set(b.x,b.y+2,b.z);this.shield.rotation.y=this.time*.3;}if(mesh.visible&&b.hp>0){this.hud.hidden=false;this.hud.querySelector('strong')!.textContent=d.name;const meter=this.hud.querySelector('meter')!;meter.max=d.hp;meter.value=b.hp;this.hud.querySelector('small')!.textContent=Math.ceil(b.hp)+' / '+d.hp+(encounters.shielded(kind)?' · Khiên Lá — thắp đủ ba Đèn Rễ':' · Pha '+b.phase+(b.enraged?' · Cuồng nộ':'')+(b.state==='windup'?' · Né vùng báo đòn!':''));}}
  while (this.warnings.length < encounters.telegraphs.length) {
    const marker = new THREE.Mesh(this.square, this.materials[0].clone());
    this.root.add(marker);
    this.warnings.push(marker);
  }
  for (const [i, marker] of this.warnings.entries()) {
    const t = encounters.telegraphs[i];
    marker.visible = !!t;
    if (!t) continue;
    const boss = encounters.bosses.get(t.boss);
    const ground = boss?.y ?? 0;
    const progress = THREE.MathUtils.clamp(1 - t.remaining / t.duration, 0, 1);
    const material = marker.material as THREE.MeshBasicMaterial;
    material.color.set(boss?.enraged ? '#ff8066' : boss && boss.phase >= 3 ? '#d69af2' :
      boss && boss.phase >= 2 ? '#f1bd72' : t.kind === 'surface' ? '#b4f7ff' : t.kind === 'roar' ? '#d0eb9f' : '#ed9874');
    material.opacity = t.kind === 'surface' ? .55 + .2 * Math.sin(this.time * 12) : .65 + .25 * progress;
    const texture = t.kind === 'wave' ? this.mudWave : t.kind === 'glob' ? null : this.patterns[t.kind];
    if(t.kind==='wave'){this.mudWave.offset.x=Math.min(7,Math.floor(progress*8))/8;material.color.set('#fff1d3');}
    if (material.map !== texture) {
      material.map = texture;
      material.needsUpdate = true;
    }
    marker.geometry = t.kind === 'glob' ? this.glob : this.square;
    marker.position.set(t.x, ground + .1, t.z);
    const angle = t.angle ?? 0;
    marker.rotation.set(-Math.PI / 2, 0, angle);
    if (t.length !== undefined) {
      marker.position.x += Math.sin(angle) * t.length / 2;
      marker.position.z += Math.cos(angle) * t.length / 2;
      marker.scale.set(t.radius * 2, t.length, 1);
    } else if (t.kind === 'glob') {
      marker.rotation.set(0, 0, 0);
      marker.scale.setScalar(1);
      marker.position.set(THREE.MathUtils.lerp(t.fromX!, t.x, progress),
        ground + .5 + Math.sin(progress * Math.PI) * 4, THREE.MathUtils.lerp(t.fromZ!, t.z, progress));
    } else {
      const diameter = 2 * t.radius * (t.kind === 'wave' ? progress : 1);
      marker.scale.set(diameter, diameter, 1);
    }
  }
  for(const [kind,aura]of this.auras)if(!encounters.bosses.has(kind)){aura.geometry.dispose();aura.material.dispose();aura.removeFromParent();this.auras.delete(kind);}
 }
 dispose(){this.mudWave.dispose();for(const marker of this.warnings)(marker.material as THREE.MeshBasicMaterial).dispose(); Object.values(this.patterns).forEach(texture=>texture.dispose());this.shield.geometry.dispose();this.shield.material.dispose();this.hud.remove();for(const m of this.actors.values()){m.geometry.dispose();m.material.dispose();}for(const aura of this.auras.values()){aura.geometry.dispose();aura.material.dispose();}this.glob.dispose();this.circle.dispose();this.square.dispose();this.materials.forEach(m=>m.dispose());this.root.removeFromParent();}
}
