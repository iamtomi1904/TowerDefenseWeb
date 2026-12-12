import * as THREE from 'three';
export interface NpcLabelSource{id:string;name?:string;role?:string;service?:string;kind?:string;activity?:string}
const services:Record<string,string>={livestock:'Bán con giống',seeds:'Bán hạt giống',fertilizer:'Bán phân bón',tools:'Bán dụng cụ',goods:'Bán đồ',weapons:'Bán vũ khí',materials:'Bán nguyên liệu',medicine:'Chữa bệnh',warehouse:'Gửi đồ',bounty:'Nhiệm vụ thưởng'};
export function npcNameplate(n:NpcLabelSource){
 if(n.kind==='guard'||n.role==='guard'&&n.id!=='npc:hunter_khai')return 'Lính';
 if(n.kind==='child')return 'Trẻ em';
 if(n.kind==='bard')return 'Kẻ hát rong · Biểu diễn';
 if(n.kind==='dancer')return 'Vũ công · Biểu diễn';
 if(n.service)return (n.service==='warehouse'?'Thủ kho':n.service==='bounty'?'Người tiếp nhận':n.service==='medicine'?'Thầy thuốc':'Người bán hàng')+' · '+services[n.service];
 const named:Record<string,string>={'town:origin:npc:elder':'Già Lau · Trưởng làng','town:origin:npc:merchant':'Bà Mơ · Thảo dược','town:origin:npc:smith':'Đồng · Thợ rèn','town:origin:npc:fisher':'Lão Chài · Ngư dân','npc:hunter_khai':'Khải · Thợ săn'};
 if(named[n.id])return named[n.id];
 if(n.role==='farmer')return 'Dân làng · Trồng trọt';if(n.role==='rancher')return 'Dân làng · Chăn nuôi';
 return n.name?.trim()||'Dân làng';
}
export class NpcNameplates{
 private root:HTMLDivElement|null=null;private labels=new Map<string,HTMLDivElement>();
 update(people:readonly (NpcLabelSource&{x:number;y:number;z:number})[],camera:THREE.Camera){
  if(typeof document==='undefined')return;
  if(!this.root){this.root=document.createElement('div');this.root.className='npc-nameplates';this.root.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;overflow:hidden';document.body.append(this.root);}
  const live=new Set<string>(),top=new THREE.Vector3(),foot=new THREE.Vector3(),height=innerHeight,width=innerWidth;
  for(const p of people){top.set(p.x,p.y+3.15,p.z).project(camera);foot.set(p.x,p.y,p.z).project(camera);if(top.z< -1||top.z>1||Math.abs(top.x)>1.1||Math.abs(top.y)>1.1||Math.abs(top.y-foot.y)*height/2<22)continue;live.add(p.id);let label=this.labels.get(p.id);
   if(!label){label=document.createElement('div');label.style.cssText='position:absolute;white-space:nowrap;transform:translate(-50%,-100%);font:11px/1.35 sans-serif;color:#fff1c6;background:#12231dc7;border:1px solid #bca36c70;border-radius:3px;padding:2px 5px;text-shadow:0 1px 2px #000';label.dataset.npc=p.id;this.root.append(label);this.labels.set(p.id,label);}
   const text=npcNameplate(p);if(label.textContent!==text)label.textContent=text;label.style.left=((top.x*.5+.5)*width)+'px';label.style.top=((-top.y*.5+.5)*height)+'px';label.hidden=false;
  }
  for(const [id,label]of this.labels)if(!live.has(id)){label.remove();this.labels.delete(id);}
 }
 dispose(){this.root?.remove();this.root=null;this.labels.clear();}
}
