import type {WorkInspection} from './work-inspection.ts';
export class WorkInspectionView {
 readonly root=document.createElement('aside');private signature='';private viewport='';private width=280;private height=180;
 constructor(){this.root.id='world-work-tooltip';this.root.setAttribute('role','tooltip');this.root.hidden=true;document.body.append(this.root);}
 show(info:WorkInspection|null,x:number,y:number){
  if(!info){this.root.hidden=true;return;}
  const viewport=innerWidth+':'+innerHeight;if(this.viewport!==viewport){this.viewport=viewport;this.signature='';}
  const signature=JSON.stringify([info.id,info.title,info.lines,info.progress]);this.root.hidden=false;
  if(signature!==this.signature){this.signature=signature;this.root.replaceChildren();const title=document.createElement('strong');title.textContent=info.title;this.root.append(title);
   for(const line of info.lines){const p=document.createElement('p');p.textContent=line;this.root.append(p);}
   if(info.progress!==undefined){const bar=document.createElement('progress');bar.max=1;bar.value=Math.max(0,Math.min(1,info.progress));bar.setAttribute('aria-label',info.title+' · tiến độ');this.root.append(bar);}
   this.width=this.root.offsetWidth;this.height=this.root.offsetHeight;
  }
  const left=Math.max(8,Math.min(x+18,innerWidth-this.width-8)),top=y+this.height+22<innerHeight?y+18:Math.max(8,y-this.height-12);
  this.root.style.left=left+'px';this.root.style.top=top+'px';
 }
 dispose(){this.root.remove();}
}
