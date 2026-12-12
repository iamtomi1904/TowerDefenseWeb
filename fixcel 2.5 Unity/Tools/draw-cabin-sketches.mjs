import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),req=createRequire(path.join(root,'../TowerDefenseWeb/package.json')),sharp=req('sharp'),out=path.join(root,'Docs/ArtReview/cabins');fs.mkdirSync(out,{recursive:true});
for(let view=0;view<4;view++){
 const W=view%2?6.426:9.18,D=view%2?9.18:6.426,s=1060/(W+D),base=1120,origin=110+W*s,H=3.5,peak=7.0,front=view<2,face=view%2?'right':'left';let parts=[];
 if(peak-H<=Math.max(W,D)*.5*Math.tan(Math.PI/6))throw Error('Gable pitch must hide the far roof at the source camera elevation');
 const P=(x,y,z)=>[origin+(z-x)*s,base-(x+z)*s*.5-y*s*Math.sqrt(1.5)];
 const poly=(pts,fill,stroke='#422e20',w=4)=>parts.push('<polygon points="'+pts.map(p=>P(...p).join(',')).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>');
 const line=(pts,color='#6c452b',w=4)=>parts.push('<polyline points="'+pts.map(p=>P(...p).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>');
 poly([[0,0,0],[W,0,0],[W,H,0],[0,H,0]],'#d8c39b');poly([[0,0,0],[0,0,D],[0,H,D],[0,H,0]],'#e4d0a8');
 const F=(t,y)=>face==='left'?[t,y,0]:[0,y,t],N=face==='left'?W:D;
 poly([F(0,H),F(N,H),F(N/2,peak)],'#ecdbb8');
 for(const which of ['left','right']){let len=which==='left'?W:D,Q=(t,y)=>which==='left'?[t,y,0]:[0,y,t];poly([Q(0,0),Q(len,0),Q(len,.45),Q(0,.45)],'#8e8b7b');for(let r=0;r<3;r++){let y=r*.15;line([Q(0,y),Q(len,y)],'#535348',3);for(let t=r%2*.65;t<len;t+=1.3)line([Q(t,y),Q(t,y+.15)],'#535348',3);}for(const y of [.48,H-.08])line([Q(0,y),Q(len,y)],'#7d4b29',13);for(let t=0;t<=len+.01;t+=len/3)line([Q(t,.45),Q(t,H)],'#754729',13);
  const window=(t,y=1.1,ww=.95,hh=1.25)=>{poly([Q(t-ww/2,y),Q(t+ww/2,y),Q(t+ww/2,y+hh),Q(t-ww/2,y+hh)],'#e6b95b');line([Q(t,y),Q(t,y+hh)],'#5d472b',7);line([Q(t-ww/2,y+hh/2),Q(t+ww/2,y+hh/2)],'#5d472b',7);};
  if(which===face&&front){let t=len/2;poly([Q(t-.65,.45),Q(t+.65,.45),Q(t+.65,2.45),Q(t+.35,2.7),Q(t-.35,2.7),Q(t-.65,2.45)],'#83532d');for(let z=t-.5;z<t+.6;z+=.25)line([Q(z,.45),Q(z,2.42)],'#b17c43',3);window(len*.18);window(len*.82);}else{window(len*.3);window(len*.7);}
 }
 line([F(0,H),F(N/2,peak),F(N,H)],'#81502c',16);line([F(N/2,H),F(N/2,peak)],'#81502c',10);
 if(front){poly([F(N/2-.5,H+.3),F(N/2+.5,H+.3),F(N/2+.5,H+1.15),F(N/2-.5,H+1.15)],'#e8be60');line([F(N/2,H+.3),F(N/2,H+1.15)],'#6d4b28',5);}
 else{line([F(N*.25,H),F(N*.5,peak-.15),F(N*.75,H)],'#81502c',8);}
 const span=face==='left'?W:D,run=face==='left'?D:W,R=(t,r)=>face==='left'?[t,H+(peak-H)*t/(span/2),r]:[r,H+(peak-H)*t/(span/2),t];
 poly([R(-.25,-.25),R(-.25,run+.25),R(span/2,run+.25),R(span/2,-.25)],'#5c7042');
 for(let t=-.25;t<span/2;t+=.42){line([R(t,-.25),R(t,run+.25)],'#2f432b',5);for(let r=-.25+(Math.round(t/.42)%2)*.55;r<run+.25;r+=1.1)line([R(t,r),R(Math.min(span/2,t+.42),r)],'#9ca567',3);}
 line([R(span/2,-.25),R(span/2,run+.25)],'#ac8050',13);
 const C=face==='left'?[W*.2,D*.65]:[W*.65,D*.2],cx=C[0],cz=C[1],cy=H+(peak-H)*.4;
 poly([[cx,cy,cz],[cx+.8,cy,cz],[cx+.8,6.6,cz],[cx,6.6,cz]],'#c1ad89');poly([[cx,cy,cz],[cx,cy,cz+.8],[cx,6.6,cz+.8],[cx,6.6,cz]],'#e7d5b1');poly([[cx,6.6,cz],[cx+.8,6.6,cz],[cx+.8,6.6,cz+.8],[cx,6.6,cz+.8]],'#4c4030');
 const name=['house_cabin','house_cabin_r1','house_cabin_r3','house_cabin_r2'][view],svg='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1280"><rect width="1280" height="1280" fill="white"/>'+parts.join('')+'</svg>';
 fs.writeFileSync(path.join(out,name+'-sketch.svg'),svg);await sharp(Buffer.from(svg)).png().toFile(path.join(out,name+'-sketch.png'));fs.writeFileSync(path.join(out,name+'-sketch.json'),JSON.stringify({view,name,width:W,depth:D,canvas:[1280,1280],left:P(W,0,0),corner:P(0,0,0),right:P(0,0,D),front,gableFace:face},null,2));
}
console.log('CABIN_PROJECTION_SKETCHES_SAVED');
